const fs = require("fs");
const readline = require("readline");

async function listBooks() {
  const fileStream = fs.createReadStream("EnglishPassionBible.xml");
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity,
  });

  const books = [];
  for await (const line of rl) {
    const match = line.match(/<book number="(\d+)">/);
    if (match) {
      books.push(match[1]);
    }
  }
  console.log("Books found:", books.join(", "));
  console.log("Total books:", books.length);
}

listBooks();
