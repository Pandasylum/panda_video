@echo off
cd /d "%~dp0"
(python -m earshot --help
echo ===== MAKE
python -m earshot make --help
echo ===== PKG
python -c "import earshot,os;print(os.path.dirname(earshot.__file__))"
) > earshot_aide.txt 2>&1
for /f "delims=" %%p in ('python -c "import earshot,os;print(os.path.dirname(earshot.__file__))"') do xcopy /e /i /y "%%p" "_earshot_src" >nul
