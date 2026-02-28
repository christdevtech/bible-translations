const fs = require("fs");
const xml = `
	<testament name="Old">
		<book number="1">
			<chapter number="1">
				<verse number="1">Genesis 1:1</verse>
			</chapter>
		</book>
	</testament>
	<testament name="New">
		<book number="40">
			<chapter number="1">
				<verse number="1">Matthew 1:1</verse>
			</chapter>
		</book>
	</testament>
`;

const bookRegex = /<book number="(\d+)">([\s\S]*?)<\/book>/g;
let match;
const results = [];
while ((match = bookRegex.exec(xml)) !== null) {
  results.push("Found book: " + match[1]);
}
fs.writeFileSync("test_output.txt", results.join("\n"));
