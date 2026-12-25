// Abyss Launcher PC — Pure Rust Core Engine
// Created by Abhay (@Abhayni) — Adapted from millida/launcher (GPL-3.0)

use std::fs::File;
use std::io::{self, Read};
use std::path::Path;

const MURMUR_M: u32 = 0x5bd1_e995;
const MURMUR_R: u32 = 24;
const PASS_BUF: usize = 256 * 1024;

pub const GC_FLAGS: &[&str] = &[
    "-XX:+UseG1GC",
    "-XX:+ParallelRefProcEnabled",
    "-XX:MaxGCPauseMillis=50",
    "-XX:+UnlockExperimentalVMOptions",
    "-XX:+DisableExplicitGC",
    "-XX:G1NewSizePercent=30",
    "-XX:G1MaxNewSizePercent=40",
    "-XX:G1HeapRegionSize=8M",
    "-XX:G1ReservePercent=20",
    "-XX:G1HeapWastePercent=5",
    "-XX:G1MixedGCCountTarget=4",
    "-XX:InitiatingHeapOccupancyPercent=15",
    "-XX:G1MixedGCLiveThresholdPercent=90",
    "-XX:G1RSetUpdatingPauseTimePercent=5",
    "-XX:SurvivorRatio=32",
    "-XX:+PerfDisableSharedMem",
    "-XX:MaxTenuringThreshold=1",
];

fn is_skipped(b: u8) -> bool {
    matches!(b, 9 | 10 | 13 | 32)
}

/// Exact CurseForge 32-bit MurmurHash2 (seed = 1) over whitespace-stripped bytes.
pub fn murmur2_bytes(data: &[u8]) -> u32 {
    let filtered: Vec<u8> = data.iter().copied().filter(|b| !is_skipped(*b)).collect();
    let mut h: u32 = 1 ^ (filtered.len() as u32);
    let mut chunks = filtered.chunks_exact(4);
    for c in &mut chunks {
        let mut k = u32::from_le_bytes([c[0], c[1], c[2], c[3]]);
        k = k.wrapping_mul(MURMUR_M);
        k ^= k >> MURMUR_R;
        k = k.wrapping_mul(MURMUR_M);
        h = h.wrapping_mul(MURMUR_M);
        h ^= k;
    }
    let tail = chunks.remainder();
    if !tail.is_empty() {
        if tail.len() >= 3 {
            h ^= (tail[2] as u32) << 16;
        }
        if tail.len() >= 2 {
            h ^= (tail[1] as u32) << 8;
        }
        h ^= tail[0] as u32;
        h = h.wrapping_mul(MURMUR_M);
    }
    h ^= h >> 13;
    h = h.wrapping_mul(MURMUR_M);
    h ^= h >> 15;
    h
}

pub fn fingerprint_file(path: &Path) -> io::Result<u32> {
    let mut buf = vec![0u8; PASS_BUF];
    let mut kept: u64 = 0;
    {
        let mut f = File::open(path)?;
        loop {
            let n = f.read(&mut buf)?;
            if n == 0 {
                break;
            }
            kept += buf[..n].iter().filter(|b| !is_skipped(**b)).count() as u64;
        }
    }
    let mut h: u32 = 1 ^ (kept as u32);
    let mut chunk = [0u8; 4];
    let mut filled = 0usize;
    let mut f = File::open(path)?;
    loop {
        let n = f.read(&mut buf)?;
        if n == 0 {
            break;
        }
        for &b in &buf[..n] {
            if is_skipped(b) {
                continue;
            }
            chunk[filled] = b;
            filled += 1;
            if filled == 4 {
                let mut k = u32::from_le_bytes(chunk);
                k = k.wrapping_mul(MURMUR_M);
                k ^= k >> MURMUR_R;
                k = k.wrapping_mul(MURMUR_M);
                h = h.wrapping_mul(MURMUR_M);
                h ^= k;
                filled = 0;
            }
        }
    }
    if filled > 0 {
        if filled >= 3 {
            h ^= (chunk[2] as u32) << 16;
        }
        if filled >= 2 {
            h ^= (chunk[1] as u32) << 8;
        }
        h ^= chunk[0] as u32;
        h = h.wrapping_mul(MURMUR_M);
    }
    h ^= h >> 13;
    h = h.wrapping_mul(MURMUR_M);
    h ^= h >> 15;
    Ok(h)
}

/// Exact Minecraft -> Java major mapping (26.x -> 25, 1.20.5+ -> 21, 1.17+ -> 17, older -> 8).
pub fn java_major_for(version: &str) -> u32 {
    let parts: Vec<&str> = version.split(['.', '-', ' ']).take(3).collect();
    let num = |i: usize| parts.get(i).and_then(|p| p.parse::<u32>().ok());
    let lead: u32 = parts
        .first()
        .map(|p| p.chars().take_while(|c| c.is_ascii_digit()).collect::<String>())
        .and_then(|d| d.parse().ok())
        .unwrap_or(0);
    let (major, minor, patch) = match num(0) {
        Some(m) => (m, num(1).unwrap_or(0), num(2).unwrap_or(0)),
        None => return if lead >= 26 { 25 } else { 21 },
    };
    if major != 1 {
        return if major >= 26 { 25 } else { 21 };
    }
    match (minor, patch) {
        (m, _) if m >= 21 => 21,
        (20, p) if p >= 5 => 21,
        (m, _) if m >= 17 => 17,
        _ => 8,
    }
}

/// Safe JVM heap ceiling in MB (mirrors millida/tuning.rs).
pub fn safe_ceiling_mb(total_mb: u64) -> u32 {
    let by_total = (total_mb / 2)
        .min(4096)
        .max(total_mb * 3 / 8)
        .max(total_mb.saturating_sub(10240));
    by_total.clamp(2048, 12288) as u32
}

/// Quick crash classifier returning `(kind, summary)`.
pub fn classify_crash(log: &str) -> (&'static str, &'static str) {
    let low = log.to_lowercase();
    if low.contains("can only blur once per frame") {
        ("blur_twice", "Upgrade Abyss Wardrobe to v1.2.1")
    } else if low.contains("outofmemoryerror") || low.contains("gc overhead limit exceeded") {
        ("oom", "Increase/auto-tune JVM heap & enable G1GC")
    } else if low.contains("mod resolution failed") || low.contains("missing required dependencies") {
        ("missing_deps", "Install missing required Fabric dependency")
    } else if low.contains("unsupportedclassversionerror") {
        ("java_version", "Switch instance Java runtime version")
    } else if low.contains("mixinapplyerror") {
        ("mixin", "Disable conflicting Mixin mod")
    } else {
        ("unknown", "No known critical crash signature detected")
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_murmur2_ignores_whitespace() {
        assert_eq!(murmur2_bytes(b"ab"), murmur2_bytes(b" a \n\r\t b "));
        assert_ne!(murmur2_bytes(b"sodium"), murmur2_bytes(b"lithium"));
    }

    #[test]
    fn test_java_mapping() {
        assert_eq!(java_major_for("1.8.9"), 8);
        assert_eq!(java_major_for("1.19.4"), 17);
        assert_eq!(java_major_for("1.20.4"), 17);
        assert_eq!(java_major_for("1.20.6"), 21);
        assert_eq!(java_major_for("1.21.11"), 21);
        assert_eq!(java_major_for("26.1"), 25);
    }

    #[test]
    fn test_safe_ceiling() {
        assert_eq!(safe_ceiling_mb(8192), 4096);
        assert_eq!(safe_ceiling_mb(16384), 6144);
        assert_eq!(safe_ceiling_mb(32768), 12288);
    }

    #[test]
    fn test_classify_crash() {
        assert_eq!(classify_crash("java.lang.IllegalStateException: Can only blur once per frame").0, "blur_twice");
        assert_eq!(classify_crash("java.lang.OutOfMemoryError: Java heap space").0, "oom");
    }
}
