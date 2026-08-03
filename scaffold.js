const fs = require('fs');
const path = require('path');

const staffRoutes = [
  'src/app/staff/tasks/page.tsx',
  'src/app/staff/tasks/[taskId]/page.tsx',
  'src/app/staff/projects/page.tsx',
  'src/app/staff/projects/[projectId]/page.tsx',
  'src/app/staff/conversations/page.tsx',
  'src/app/staff/conversations/[conversationId]/page.tsx',
  'src/app/staff/files/page.tsx',
  'src/app/staff/notifications/page.tsx',
  'src/app/staff/workload/page.tsx',
];

const designRoutes = [
  'src/app/staff/design/projects/page.tsx',
  'src/app/staff/design/projects/[projectId]/page.tsx',
  'src/app/staff/design/briefs/[briefId]/page.tsx',
  'src/app/staff/design/deliverables/page.tsx',
  'src/app/staff/design/deliverables/[deliverableId]/page.tsx',
  'src/app/staff/design/revisions/page.tsx',
  'src/app/staff/design/revisions/[revisionId]/page.tsx',
  'src/app/staff/design/review/page.tsx',
];

const deliveryRoutes = [
  'src/app/admin/delivery/page.tsx',
  'src/app/admin/delivery/projects/[projectId]/page.tsx',
  'src/app/admin/delivery/review/page.tsx',
  'src/app/admin/delivery/revisions/page.tsx',
  'src/app/admin/delivery/workload/page.tsx',
];

const clientRoutes = [
  'src/app/portal/project/deliverables/page.tsx',
  'src/app/portal/project/deliverables/[deliverableId]/page.tsx',
];

function generatePage(filepath, permission) {
  const isDynamic = filepath.includes('[');
  let paramStr = '';
  if (isDynamic) {
    paramStr = `{ params }: { params: { [key: string]: string } }`;
  }
  
  const content = `import { requireStaffContext } from '@/modules/auth/application/staff-context'
import { requireClientContext } from '@/modules/auth/application/client-context'

export default async function Page(${paramStr}) {
  ${filepath.includes('/portal') ? 
    `const ctx = await requireClientContext()` :
    `const ctx = await requireStaffContext('${permission}')`
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">${path.basename(path.dirname(filepath))}</h1>
      <p>This is a scaffolded page for ${filepath}.</p>
    </div>
  )
}
`;
  fs.writeFileSync(filepath, content);
}

staffRoutes.forEach(r => generatePage(r, 'staff.workspace.read'));
designRoutes.forEach(r => generatePage(r, 'design.workspace.read'));
deliveryRoutes.forEach(r => generatePage(r, 'delivery.capacity.read'));
clientRoutes.forEach(r => {
  fs.mkdirSync(path.dirname(r), { recursive: true });
  generatePage(r, '');
});

console.log('Pages scaffolded successfully.');
