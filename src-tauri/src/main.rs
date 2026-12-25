// Abyss Launcher PC — Tauri 2 Entry Point (GPL-3.0)
// Created by Abhay (@Abhayni) — Inspired by millida/launcher

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod abyss_core;

use serde::Serialize;
use std::path::Path;
use sysinfo::System;

#[derive(Serialize)]
struct TuneResponse {
    safe_ceiling_mb: u32,
    total_ram_mb: u64,
    gc_flags: Vec<&'static str>,
}

#[derive(Serialize)]
struct CrashResponse {
    kind: &'static str,
    recommendation: &'static str,
}

#[tauri::command]
fn abyss_java_for(mc_version: String) -> u32 {
    abyss_core::java_major_for(&mc_version)
}

#[tauri::command]
fn abyss_auto_tune() -> TuneResponse {
    let mut sys = System::new();
    sys.refresh_memory();
    let total_ram_mb = sys.total_memory() / (1024 * 1024);
    TuneResponse {
        safe_ceiling_mb: abyss_core::safe_ceiling_mb(total_ram_mb),
        total_ram_mb,
        gc_flags: abyss_core::GC_FLAGS.to_vec(),
    }
}

#[tauri::command]
fn abyss_fingerprint(file_path: String) -> Result<u32, String> {
    abyss_core::fingerprint_file(Path::new(&file_path)).map_err(|e| e.to_string())
}

#[tauri::command]
fn abyss_analyze_crash(log_text: String) -> CrashResponse {
    let (kind, recommendation) = abyss_core::classify_crash(&log_text);
    CrashResponse { kind, recommendation }
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            abyss_java_for,
            abyss_auto_tune,
            abyss_fingerprint,
            abyss_analyze_crash
        ])
        .run(tauri::generate_context!())
        .expect("error while running Abyss Launcher Tauri");
}
