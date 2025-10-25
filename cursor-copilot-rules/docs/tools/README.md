# Tools — Documentation Template

Create a file here per tool: `docs/tools/<tool-name>.md`

```markdown
# <Tool Name>
**Intent:** <one-line purpose>  
**Context:** <when to use>  
**Forces:** <trade-offs>  
**Solution:** <summary and diagram>  
**Status:** Proposed | Accepted | Deprecated

## Diagram (Mermaid)
```mermaid
flowchart TD
  A[Trigger] --> B[Tool]
  B --> C[Action/Adapter]
  C --> D[Outputs]
```
\`\`\`

## Usage
Steps, config, error handling.

## Testability
Unit seams, fakes/mocks, observability hooks.
```
