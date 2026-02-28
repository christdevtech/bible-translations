const fs = require("fs");
const xmlPath = "EnglishPassionBible.xml";
try {
  const xml = fs.readFileSync(xmlPath, "utf8");
  console.log("File length:", xml.length);
  console.log("First 500 chars:", JSON.stringify(xml.substring(0, 500)));

  const bookRegex = /<book number="(\d+)">/g;
  let match;
  let count = 0;
  while ((match = bookRegex.exec(xml)) !== null) {
    console.log(`Match ${++count}: ${match[0]}, Number: ${match[1]}`);
    if (count > 5) break;
  }
  console.log("Total book matches found:", count);
} catch (e) {
  console.error(e);
}
