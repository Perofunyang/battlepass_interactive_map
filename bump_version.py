import os
import re
import sys

HTML_FILES = ["./index.html", "./en.html"]
REGISTRY_FILE = "./js/seasons/registry.js"


def bump_version(new_version: str):
    new_version = new_version.strip()
    if not new_version:
        print("❌ 버전 값이 비어 있습니다.")
        return

    # 1. index.html, en.html 내 로컬 css/js ?v=... 일괄 변경 (Leaflet 등 외부 CDN 제외)
    html_pattern = re.compile(r'(\./(?:css|js)/[^"\'\s?]+\.(?:css|js)\?v=)[^"\'\s&]+')
    for path in HTML_FILES:
        if not os.path.exists(path):
            print(f"⚠️ 파일 없음: {path}")
            continue
        with open(path, "r", encoding="utf-8") as f:
            content = f.read()
        updated, count = html_pattern.subn(rf"\g<1>{new_version}", content)
        with open(path, "w", encoding="utf-8") as f:
            f.write(updated)
        print(f"✅ {path}: {count}곳 → v={new_version}")

    # 2. js/seasons/registry.js 내 assetVersion 변경
    if os.path.exists(REGISTRY_FILE):
        with open(REGISTRY_FILE, "r", encoding="utf-8") as f:
            content = f.read()
        reg_pattern = re.compile(r"(assetVersion\s*:\s*['\"])[^'\"]+(['\"])")
        updated, count = reg_pattern.subn(rf"\g<1>{new_version}\g<2>", content)
        with open(REGISTRY_FILE, "w", encoding="utf-8") as f:
            f.write(updated)
        print(f"✅ {REGISTRY_FILE}: {count}곳 → '{new_version}'")
    else:
        print(f"⚠️ 파일 없음: {REGISTRY_FILE}")


if __name__ == "__main__":
    ver = sys.argv[1] if len(sys.argv) > 1 else input("새 버전 입력 (예: 2.4): ")
    bump_version(ver)