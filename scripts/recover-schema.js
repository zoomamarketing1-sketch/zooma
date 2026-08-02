const fs = require('fs')

const logPath = '/home/moayad/.gemini/antigravity/brain/5a204c2a-4c49-4a20-b3cb-98b5fbade1e7/.system_generated/logs/transcript_full.jsonl'
const lines = fs.readFileSync(logPath, 'utf8').split('\n')

let originalSchema = null;

for (let i = lines.length - 1; i >= 0; i--) {
  if (!lines[i]) continue;
  try {
    const entry = JSON.parse(lines[i])
    if (entry.content && entry.content.includes('File Path: `file:///home/moayad/Desktop/zooma/prisma/schema.prisma`')) {
      if (entry.content.includes('Total Lines: 786')) {
        // Extract the schema lines
        const match = entry.content.match(/Showing lines 1 to 786\n[\s\S]*?(?=\nThe above content shows)/)
        if (match) {
          const rawLines = match[0].split('\n').slice(2) // Skip "Showing..." and "The following..."
          originalSchema = rawLines.map(line => line.replace(/^\d+:\s?/, '')).join('\n')
          break;
        }
      }
    }
  } catch(e) {}
}

if (originalSchema) {
  fs.writeFileSync('/home/moayad/Desktop/zooma/prisma/schema.prisma', originalSchema)
  console.log('Successfully recovered schema.prisma!')
} else {
  console.log('Could not find original schema.')
}
