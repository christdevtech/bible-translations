const fs = require("fs");
const path = require("path");

const BOOK_NAMES = [
  "Genesis",
  "Exodus",
  "Leviticus",
  "Numbers",
  "Deuteronomy",
  "Joshua",
  "Judges",
  "Ruth",
  "1 Samuel",
  "2 Samuel",
  "1 Kings",
  "2 Kings",
  "1 Chronicles",
  "2 Chronicles",
  "Ezra",
  "Nehemiah",
  "Esther",
  "Job",
  "Psalm",
  "Proverbs",
  "Ecclesiastes",
  "Song Of Solomon",
  "Isaiah",
  "Jeremiah",
  "Lamentations",
  "Ezekiel",
  "Daniel",
  "Hosea",
  "Joel",
  "Amos",
  "Obadiah",
  "Jonah",
  "Micah",
  "Nahum",
  "Habakkuk",
  "Zephaniah",
  "Haggai",
  "Zechariah",
  "Malachi",
  "Matthew",
  "Mark",
  "Luke",
  "John",
  "Acts",
  "Romans",
  "1 Corinthians",
  "2 Corinthians",
  "Galatians",
  "Ephesians",
  "Philippians",
  "Colossians",
  "1 Thessalonians",
  "2 Thessalonians",
  "1 Timothy",
  "2 Timothy",
  "Titus",
  "Philemon",
  "Hebrews",
  "James",
  "1 Peter",
  "2 Peter",
  "1 John",
  "2 John",
  "3 John",
  "Jude",
  "Revelation",
];

function convert() {
  const xmlPath = path.resolve(__dirname, "EnglishPassionBible.xml");
  const outputRoot = __dirname;
  const tpbDir = path.join(outputRoot, "TPB");
  const booksDir = path.join(tpbDir, "TPB_books");

  console.log(`Reading ${xmlPath}...`);
  if (!fs.existsSync(xmlPath)) {
    console.error("File not found!");
    return;
  }

  const xml = fs.readFileSync(xmlPath, "utf8");
  const bibleData = {};

  console.log("Parsing XML...");
  // Simple regex approach for standalone script without external dependencies
  const bookRegex = /<book number="(\d+)">([\s\S]*?)<\/book>/g;
  let bookMatch;

  while ((bookMatch = bookRegex.exec(xml)) !== null) {
    const bookNum = parseInt(bookMatch[1]);
    const bookContent = bookMatch[2];
    const bookName = BOOK_NAMES[bookNum - 1];

    if (!bookName) {
      console.warn(`Warning: Unknown book number ${bookNum}`);
      continue;
    }

    bibleData[bookName] = {};

    const chapterRegex = /<chapter number="(\d+)">([\s\S]*?)<\/chapter>/g;
    let chapterMatch;
    while ((chapterMatch = chapterRegex.exec(bookContent)) !== null) {
      const chapNum = chapterMatch[1];
      bibleData[bookName][chapNum] = {};

      const verseRegex = /<verse number="(\d+)">([\s\S]*?)<\/verse>/g;
      let verseMatch;
      while ((verseMatch = verseRegex.exec(chapterMatch[2])) !== null) {
        const verseNum = verseMatch[1];
        let text = verseMatch[2].trim();

        // Basic entity decoding
        text = text
          .replace(/&lt;/g, "<")
          .replace(/&gt;/g, ">")
          .replace(/&amp;/g, "&")
          .replace(/&quot;/g, '"')
          .replace(/&apos;/g, "'");

        bibleData[bookName][chapNum][verseNum] = text;
      }
    }
  }

  console.log("Creating directories...");
  if (!fs.existsSync(tpbDir)) fs.mkdirSync(tpbDir, { recursive: true });
  if (!fs.existsSync(booksDir)) fs.mkdirSync(booksDir, { recursive: true });

  console.log("Writing monolithic JSON...");
  fs.writeFileSync(
    path.join(tpbDir, "TPB_bible.json"),
    JSON.stringify(bibleData, null, 4),
    "utf8",
  );

  console.log("Writing individual book files...");
  for (const [bookName, content] of Object.entries(bibleData)) {
    const bookPath = path.join(booksDir, `${bookName}.json`);
    fs.writeFileSync(
      bookPath,
      JSON.stringify({ [bookName]: content }, null, 2),
      "utf8",
    );
  }

  console.log(`Success! Converted ${Object.keys(bibleData).length} books.`);
}

convert();
