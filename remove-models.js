const fs = require('fs');
let schema = fs.readFileSync('prisma/schema.prisma', 'utf8');
const modelsToRemove = [
  'Task', 'TaskDependency', 'TaskChecklistItem', 'WorkComment', 'WorkMention', 
  'WorkWatcher', 'WorkHandoff', 'WorkBlocker', 'ProjectMilestone', 
  'ClientProgressUpdate', 'ClientActionRequest', 'StaffAvailability'
];

for (const model of modelsToRemove) {
  const regex = new RegExp(`model ${model} \\{[^}]+\\}`, 'g');
  schema = schema.replace(regex, '');
}

// Remove references in User model
const userRefs = [
  'taskDependenciesCreated', 'taskChecklistItemsCompleted', 'workComments',
  'workMentionsAuthored', 'workMentionsReceived', 'workWatchers',
  'workHandoffsFrom', 'workHandoffsTo', 'workBlockersRaised',
  'workBlockersResolved', 'clientProgressPublished', 'clientActionsCreated',
  'clientActionsCompleted', 'StaffAvailability'
];

for (const ref of userRefs) {
  const regex = new RegExp(`\\s+${ref}\\s+.*\\n`, 'g');
  schema = schema.replace(regex, '\n');
}

fs.writeFileSync('prisma/schema.prisma', schema);
