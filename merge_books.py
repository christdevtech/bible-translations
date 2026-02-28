import json
import os
import re
import sys

# Books of the bible in order for merging
books_list = ["Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy", "Joshua", "Judges", "Ruth", "1 Samuel",
         "2 Samuel", "1 Kings", "2 Kings", "1 Chronicles", "2 Chronicles", "Ezra", "Nehemiah", "Esther", "Job",
         "Psalm", "Proverbs", "Ecclesiastes", "Song Of Solomon", "Isaiah", "Jeremiah", "Lamentations", "Ezekiel",
         "Daniel", "Hosea", "Joel", "Amos", "Obadiah", "Jonah", "Micah", "Nahum", "Habakkuk", "Zephaniah", "Haggai",
         "Zechariah", "Malachi", "Matthew", "Mark", "Luke", "John", "Acts", "Romans", "1 Corinthians",
         "2 Corinthians", "Galatians", "Ephesians", "Philippians", "Colossians", "1 Thessalonians",
         "2 Thessalonians", "1 Timothy", "2 Timothy", "Titus", "Philemon", "Hebrews", "James", "1 Peter", "2 Peter",
         "1 John", "2 John", "3 John", "Jude", "Revelation"]

def combine(folder, n):
    combined_data = {}
    print(f"[+] Reading books from {folder}...")
    
    # Iterate through all files in the folder
    files = [f for f in os.listdir(folder) if f.endswith('.json')]
    for file_name in files:
        fp = os.path.join(folder, file_name)
        try:
            with open(fp, 'r', encoding='utf-8') as f:
                data = json.load(f)
                if "Info" in data:
                    del data["Info"]
                for book, chapters in data.items():
                    for chapter, verses in chapters.items():
                        for verse_num, verse_content in verses.items():
                            data[book][chapter][verse_num] = verse_content.strip()
                combined_data.update(data)
        except Exception as e:
            print(f"[!] Error parsing {file_name}: {e}")

    # Write the combined data to the output file in order
    ordered_data = {book: combined_data[book] for book in books_list if book in combined_data}

    with open(n, 'w', encoding='utf-8') as out_file:
        json.dump(ordered_data, out_file, indent=4)
    print(f"[+] Created {n}")
    return ordered_data

def generate_sql(bible_translation, json_data, out_name):
    print(f"[+] Generating SQL file {out_name}...")
    with open(out_name, 'w', encoding='utf-8') as output_file:
        output_file.write(
            "create table " + bible_translation.lower() + "(book_id int not null, book varchar(255) not null, "
                                                          "chapter "
                                                          "int not null, verse int not null, text varchar(1000) not "
                                                          "null, primary key (book_id, chapter, verse));\n\n")

        for book, chapters in json_data.items():
            for chapter, verses in chapters.items():
                output_file.write(
                    "INSERT INTO " + bible_translation.lower() + "(book_id, book, chapter, verse, text) "
                                                                 "VALUES\n")
                for verse_num, verse_content in verses.items():
                    book_id = books_list.index(book) + 1
                    verse_content = re.sub(r'\s+', ' ', verse_content)
                    verse_content = verse_content.replace("'", "''")
                    output_file.write("(" + str(
                        book_id) + ",'" + book + "'," + chapter + "," + verse_num + ",'" + verse_content + "')")
                    if verse_num == list(verses.keys())[-1]:
                        output_file.write(";\n")
                    else:
                        output_file.write(",\n")
    print(f"[+] Created {out_name}")

if __name__ == '__main__':
    # List directories that look like translation folders
    dirs = [d for d in os.listdir('.') if os.path.isdir(d) and not d.startswith('.')]
    
    print("[+] Folders found:")
    for i, d in enumerate(dirs):
        print(f"{i}: {d}")
        
    choice = input("\n[+] Select a folder index to merge (or name): ")
    try:
        idx = int(choice)
        translation = dirs[idx]
    except ValueError:
        translation = choice
        
    if not os.path.exists(translation):
        print(f"[!] Folder {translation} does not exist.")
        sys.exit(1)
        
    books_dir = os.path.join(translation, f"{translation}_books")
    if not os.path.exists(books_dir):
        # Maybe it's just the folder itself
        books_dir = translation
        
    json_out = os.path.join(translation, f"{translation}_bible.json")
    sql_out = os.path.join(translation, f"{translation}_bible.sql")
    
    data = combine(books_dir, json_out)
    if data:
        generate_sql(translation, data, sql_out)
        print(f"\n[+] Successfully merged {translation}!")
    else:
        print(f"[!] No data found to merge in {books_dir}")
