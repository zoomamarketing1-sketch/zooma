// eslint-disable-next-line @typescript-eslint/no-require-imports
const fs = require('fs');



async function main() {
  const inventory = {
    lint: [],
    vitest: [],
    playwright: []
  };

  try {
    const content = fs.readFileSync('lint-results.json', 'utf8');
    const jsonStart = content.indexOf('[');
    const jsonEnd = content.indexOf(']\n');
    const lintData = JSON.parse(content.substring(jsonStart, jsonEnd + 1));
    lintData.forEach(file => {
      file.messages.forEach(msg => {
        if (msg.severity === 2 || msg.severity === 1) {
          inventory.lint.push({
            file: file.filePath.replace(process.cwd(), ''),
            rule: msg.ruleId,
            message: msg.message,
            line: msg.line
          });
        }
      });
    });
  } catch {
    console.log("Error parsing lint");
  }

  try {
    const content = fs.readFileSync('vitest-results.json', 'utf8');
    const jsonStart = content.indexOf('{');
    const jsonEnd = content.lastIndexOf('}');
    const vitestData = JSON.parse(content.substring(jsonStart, jsonEnd + 1));
    vitestData.testResults.forEach(suite => {
      if (suite.status === 'failed') {
        suite.assertionResults.forEach(test => {
          if (test.status === 'failed') {
            inventory.vitest.push({
              file: suite.name.replace(process.cwd(), ''),
              test: test.title,
              error: test.failureMessages.join('\\n').substring(0, 200)
            });
          }
        });
      }
    });
  } catch {
    console.log("Error parsing vitest");
  }

  try {
    const content = fs.readFileSync('playwright-results.json', 'utf8');
    const jsonStart = content.indexOf('{');
    const jsonEnd = content.lastIndexOf('}');
    const playwrightData = JSON.parse(content.substring(jsonStart, jsonEnd + 1));
    playwrightData.suites.forEach(suite => {
      suite.specs.forEach(spec => {
        if (!spec.ok) {
          inventory.playwright.push({
            file: spec.file,
            test: spec.title,
            error: spec.tests[0].results[0].error?.message?.substring(0, 200) || "Failed"
          });
        }
      });
    });
  } catch {
    console.log("Error parsing playwright");
  }

  let md = `# Phase 6A Failure Inventory\n\n`;
  md += `## A. Lint\n`;
  inventory.lint.forEach(l => { md += `- **File:** ${l.file}:${l.line}\n  - **Rule:** ${l.rule}\n  - **Error:** ${l.message}\n  - **Root Cause:** Needs investigation\n  - **Phase 6A Relevance:** Code Quality\n  - **Planned Fix:** Resolve or typed ignore\n  - **Status:** Pending\n  - **Blocks Gate:** Yes\n\n`; });
  
  md += `## B. Identity unit tests & C. PostgreSQL integration tests (Vitest)\n`;
  inventory.vitest.forEach(v => { md += `- **File:** ${v.file}\n  - **Test:** ${v.test}\n  - **Error:** ${v.error.split('\\n')[0]}\n  - **Root Cause:** Needs investigation\n  - **Phase 6A Relevance:** Core Auth/DB\n  - **Planned Fix:** Fix assertion or logic\n  - **Status:** Pending\n  - **Blocks Gate:** Yes\n\n`; });
  
  md += `## D. Playwright authentication tests\n`;
  inventory.playwright.forEach(p => { md += `- **File:** ${p.file}\n  - **Test:** ${p.test}\n  - **Error:** ${p.error.split('\\n')[0]}\n  - **Root Cause:** Needs investigation\n  - **Phase 6A Relevance:** E2E flows\n  - **Planned Fix:** Fix tests/flows\n  - **Status:** Pending\n  - **Blocks Gate:** Yes\n\n`; });
  
  md += `## F. Missing required tests\n`;
  md += `- **Google OIDC Contract Evidence**\n  - **Error:** Tests missing\n  - **Planned Fix:** Implement test suite in \`test/google-oidc.test.ts\`\n  - **Status:** Pending\n  - **Blocks Gate:** Yes\n\n`;
  md += `- **Security Center Playwright**\n  - **Error:** Tests missing\n  - **Planned Fix:** Implement \`e2e/security-center.spec.ts\` and feature\n  - **Status:** Pending\n  - **Blocks Gate:** Yes\n\n`;
  md += `- **Authentication Block Specific Routes**\n  - **Error:** Tests missing\n  - **Planned Fix:** Add tests for forgot-pwd, register, etc. to \`test/auth.test.ts\`\n  - **Status:** Pending\n  - **Blocks Gate:** Yes\n\n`;
  md += `- **Registration Concurrency Proof**\n  - **Error:** Test missing\n  - **Planned Fix:** Implement test in \`test/registration-concurrency.test.ts\`\n  - **Status:** Pending\n  - **Blocks Gate:** Yes\n\n`;
  
  fs.writeFileSync('docs/audits/phase_6a_failure_inventory.md', md);
  console.log("Inventory generated.");
}
main();
