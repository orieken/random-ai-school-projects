# Patterns — Documentation Template

Create a file here per pattern: `docs/patterns/<pattern-name>.md`

```markdown
# <Pattern Name>
**Intent:**  
**Context:**  
**Forces:**  
**Solution:**  
**Consequences:** + / -  
**References:** Code, ADRs

## Diagram (Mermaid)
```mermaid
flowchart LR
  C[Client] --> F[Facade]
  F --> A[Adapter/Port]
  A --> S[Service/Impl]
```
\`\`\`
```
