================================================================================
  MediRemind Desktop Client (Windows Standalone Production Release v1.0.0)
  Course: Application Development and Emerging Technologies
  Instructor: Mr. Henzon Paul Dionsay
  Team: Beergin
  Front-End Developer: Jibson Cabilin (@jizzcabilin-art)
================================================================================

HOW TO RUN ON WINDOWS:
1. Extract all files from "MediRemind_Windows_v1.0.zip" into a folder of your choice.
2. Double-click "mediremind.exe" to launch the application.
3. The application will start in standard 1280x800 resolution with a minimum 
   window constraint of 1024x768 (compliant with Task 3.1 & 3.2 requirements).
4. Connect to backend API:
   - By default, it connects to http://localhost:5000/api
   - Or configure your VS Code Dev Tunnel HTTPS endpoint in Profile & Settings.

PACKAGE CONTENTS:
- mediremind.exe              : Main application runner binary
- flutter_windows.dll         : Flutter Windows embedder engine
- window_manager_plugin.dll   : Window constraint & frame controller DLL
- screen_retriever_plugin.dll : Display metrics & multi-monitor support DLL
- data/icudtl.dat             : Unicode character tables
- data/flutter_assets/        : Bundled app assets, manifests, and font definitions

SYSTEM REQUIREMENTS:
- Windows 10 or Windows 11 (64-bit x86_64)
- Minimum screen resolution: 1024x768
================================================================================
