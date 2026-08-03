# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase-7c-execution.spec.ts >> Phase 7C: Staff Collaboration and Execution >> Accept Handoff (API)
- Location: e2e/phase-7c-execution.spec.ts:108:7

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

- Expected  -  1
+ Received  + 35

- Not authorized to accept this handoff
+
+ Invalid `tx.workHandoff.findUniqueOrThrow()` invocation in
+ /home/moayad/Desktop/zooma/.next/dev/server/chunks/[root-of-the-server]__1nfg4x9._.js:90:50
+
+   87 }
+   88 static async acceptHandoff(tenantId, handoffId, toUserId, expectedVersion) {
+   89     return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2f$prisma$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["prisma"].$transaction(async (tx)=>{
+ → 90         const handoff = await tx.workHandoff.findUniqueOrThrow({
+                where: {
+                  id: undefined,
+                  tenantId: "cmsdia8uf003ab5xyhlgafzg3",
+              ?   AND?: WorkHandoffWhereInput | WorkHandoffWhereInput[],
+              ?   OR?: WorkHandoffWhereInput[],
+              ?   NOT?: WorkHandoffWhereInput | WorkHandoffWhereInput[],
+              ?   workType?: StringFilter | String,
+              ?   workId?: StringFilter | String,
+              ?   fromUserId?: StringFilter | String,
+              ?   toUserId?: StringNullableFilter | String | Null,
+              ?   fromTeam?: StringNullableFilter | String | Null,
+              ?   toTeam?: StringNullableFilter | String | Null,
+              ?   status?: StringFilter | String,
+              ?   reason?: StringNullableFilter | String | Null,
+              ?   notes?: StringNullableFilter | String | Null,
+              ?   requestedAt?: DateTimeFilter | DateTime,
+              ?   acceptedAt?: DateTimeNullableFilter | DateTime | Null,
+              ?   rejectedAt?: DateTimeNullableFilter | DateTime | Null,
+              ?   completedAt?: DateTimeNullableFilter | DateTime | Null,
+              ?   version?: IntFilter | Int,
+              ?   tenant?: TenantRelationFilter | TenantWhereInput,
+              ?   fromUser?: UserRelationFilter | UserWhereInput,
+              ?   toUser?: UserNullableRelationFilter | UserWhereInput | Null
+                }
+              })
+
+ Argument `where` of type WorkHandoffWhereUniqueInput needs at least one of `id` arguments. Available options are marked with ?.
```

# Test source

```ts
  22  |   return JSON.parse(fs.readFileSync(fixturePath, 'utf-8'))
  23  | }
  24  | 
  25  | test.describe('Phase 7C: Staff Collaboration and Execution', () => {
  26  |   let fixtures: E2EFixtures
  27  |   let projectId: string
  28  |   let taskId: string
  29  |   let handoffId: string
  30  | 
  31  |   test.beforeAll(async () => {
  32  |     fixtures = loadFixtures()
  33  | 
  34  |     // Create a project for tests
  35  |     const project = await prisma.project.create({
  36  |       data: {
  37  |         tenantId: fixtures.clientATenantId,
  38  |         name: `Phase 7C Test Project ${fixtures.runId}`,
  39  |         status: 'ONBOARDING'
  40  |       }
  41  |     })
  42  |     projectId = project.id
  43  |   })
  44  | 
  45  |   test.afterAll(async () => {
  46  |     await prisma.$disconnect()
  47  |   })
  48  | 
  49  |   test('Create Task (API)', async ({ request }) => {
  50  |     const res = await request.post('/api/execution/tasks', {
  51  |       headers: {
  52  |         Cookie: `zooma_session=${fixtures.internalAdminSessionToken}`
  53  |       },
  54  |       data: {
  55  |         projectId,
  56  |         title: 'Design Logo',
  57  |         description: 'Need a vector logo',
  58  |         priority: 'HIGH',
  59  |         estimatedEffort: 5
  60  |       }
  61  |     })
  62  |     
  63  |     expect(res.status()).toBe(200)
  64  |     const task = await res.json()
  65  |     expect(task.title).toBe('Design Logo')
  66  |     expect(task.status).toBe('BACKLOG')
  67  |     expect(task.priority).toBe('HIGH')
  68  |     taskId = task.id
  69  |   })
  70  | 
  71  |   test('Update Task Status (API) to READY', async ({ request }) => {
  72  |     const res = await request.put('/api/execution/tasks', {
  73  |       headers: {
  74  |         Cookie: `zooma_session=${fixtures.internalAdminSessionToken}`
  75  |       },
  76  |       data: {
  77  |         taskId,
  78  |         status: 'READY',
  79  |         expectedVersion: 1
  80  |       }
  81  |     })
  82  |     
  83  |     expect(res.status()).toBe(200)
  84  |     const task = await res.json()
  85  |     expect(task.status).toBe('READY')
  86  |     expect(task.version).toBe(2)
  87  |   })
  88  | 
  89  |   test('Request Handoff (API)', async ({ request }) => {
  90  |     const res = await request.post('/api/execution/handoffs', {
  91  |       headers: {
  92  |         Cookie: `zooma_session=${fixtures.internalAdminSessionToken}`
  93  |       },
  94  |       data: {
  95  |         workType: 'TASK',
  96  |         workId: taskId,
  97  |         toUserId: fixtures.ownerAId // sending to another staff/owner for test
  98  |       }
  99  |     })
  100 |     
  101 |     expect(res.status()).toBe(200)
  102 |     const handoff = await res.json()
  103 |     expect(handoff.status).toBe('REQUESTED')
  104 |     expect(handoff.workId).toBe(taskId)
  105 |     handoffId = handoff.id
  106 |   })
  107 | 
  108 |   test('Accept Handoff (API)', async ({ request }) => {
  109 |     const res = await request.put('/api/execution/handoffs', {
  110 |       headers: {
  111 |         Cookie: `zooma_session=${fixtures.internalAdminSessionToken}` // Pretend admin accepts it for test
  112 |       },
  113 |       data: {
  114 |         handoffId,
  115 |         expectedVersion: 1
  116 |       }
  117 |     })
  118 |     
  119 |     // Admin was not the target toUserId (which was ownerAId), so it should fail
  120 |     expect(res.status()).toBe(400)
  121 |     const error = await res.json()
> 122 |     expect(error.error).toBe('Not authorized to accept this handoff')
      |                         ^ Error: expect(received).toBe(expected) // Object.is equality
  123 |   })
  124 | })
  125 | 
```