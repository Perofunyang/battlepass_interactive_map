import os
import re

DATA_DIR = "./data/s1"
SEASON_ID = "s1"

def migrate_data_files():
    if not os.path.isdir(DATA_DIR):
        print(f"❌ 폴더가 없습니다: {DATA_DIR}")
        return

    updated_files = 0
    missing_assets = []

    for filename in sorted(os.listdir(DATA_DIR)):
        if not filename.endswith(".js"):
            continue

        file_path = os.path.join(DATA_DIR, filename)
        with open(file_path, "r", encoding="utf-8") as f:
            content = f.read()

        original = content

        # 1. window.MAP_DATA_<mapId> = -> window.MAP_DATA.s1.<mapId> =
        # (이미 변환된 파일은 중복 실행해도 안전하게 유지)
        def replace_header(match):
            map_id = match.group(1)
            return (
                f"window.MAP_DATA = window.MAP_DATA || {{}};\n"
                f"window.MAP_DATA.{SEASON_ID} = window.MAP_DATA.{SEASON_ID} || {{}};\n"
                f"window.MAP_DATA.{SEASON_ID}.{map_id} ="
            )

        content = re.sub(
            r'window\.MAP_DATA_([a-z0-9_]+)\s*=',
            replace_header,
            content
        )

        # 2. assets/previews/... -> assets/previews/s1/... (중복 치환 방지)
        content = re.sub(
            r'(\./)?assets/previews/(?!s\d+/)',
            lambda m: f"{m.group(1) or ''}assets/previews/{SEASON_ID}/",
            content
        )

        if content != original:
            with open(file_path, "w", encoding="utf-8") as f:
                f.write(content)
            updated_files += 1
            print(f"✅ 변환 완료: {filename}")
        else:
            print(f"⏭️ 변경 사항 없음: {filename}")

        # 3. 참조된 assets 경로가 실제 디스크에 있는지 검사
        for asset_path in re.findall(r'["\']((?:\./)?assets/[^"\']+)["\']', content):
            local_path = asset_path.lstrip("./")
            if not os.path.exists(local_path):
                missing_assets.append((filename, asset_path))

    print("\n==================================================")
    print(f"변환된 JS 파일: {updated_files}개")
    if missing_assets:
        print(f"⚠️ 경로가 존재하지 않는 이미지 ({len(missing_assets)}건):")
        for fn, ap in missing_assets:
            print(f"   - [{fn}] {ap}")
    else:
        print("🎉 모든 참조 이미지 경로가 정상적으로 존재합니다!")
    print("==================================================")

if __name__ == "__main__":
    migrate_data_files()