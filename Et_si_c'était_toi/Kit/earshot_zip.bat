@echo off
cd /d "%~dp0"
powershell -NoProfile -Command "Compress-Archive -Path _earshot_src\* -DestinationPath earshot_src.zip -Force"
python -m pip show earshot > earshot_deps.txt 2>&1
python -m pip freeze >> earshot_deps.txt 2>&1
python -m earshot sounds > earshot_sounds.txt 2>&1
