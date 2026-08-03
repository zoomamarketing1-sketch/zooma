const fs = require('fs');

const schema = fs.readFileSync('prisma/schema.prisma', 'utf-8');
const modelsToFind = [
  'Project', 'Task', 'WorkAssignment', 'WorkAssignmentMember', 'Conversation'
];

modelsToFind.forEach(model => {
  const regex = new RegExp(`model ${model} \\{[^}]+\\}`, 'g');
  const match = schema.match(regex);
  if (match) {
    console.log(`\n--- ${model} ---`);
    console.log(match[0]);
  } else {
    console.log(`\n--- ${model} NOT FOUND ---`);
  }
});
