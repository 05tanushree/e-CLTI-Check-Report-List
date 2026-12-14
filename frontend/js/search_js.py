import os

def main():
    root = r"d:\MCA\MCA-IV\e-clti\frontend"
    for dirpath, _, filenames in os.walk(root):
        for f in filenames:
            if f.endswith(".js"):
                path = os.path.join(dirpath, f)
                with open(path, "r", encoding="utf-8", errors="ignore") as file:
                    content = file.read()
                    if "image" in content.lower():
                        print(f"Found 'image' in {path}")
                        # print lines containing image or validation
                        for idx, line in enumerate(content.split("\n")):
                            if "fail" in line.lower() and "image" in line.lower() or "required" in line.lower() and "image" in line.lower():
                                print(f"  Line {idx+1}: {line.strip()}")

if __name__ == "__main__":
    main()
