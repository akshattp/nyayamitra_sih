#!/bin/bash
for f in $(find src/app/\(workspace\) -name "page.tsx"); do
  # Extract the content component name (e.g. DashboardContent)
  CONTENT_COMP=$(grep -oE "[a-zA-Z0-9]+Content" "$f" | head -n 1)
  if [ -z "$CONTENT_COMP" ]; then
    # Fallback to any custom component (e.g., NewCaseForm)
    CONTENT_COMP=$(grep -oE "<[a-zA-Z0-9]+ " "$f" | grep -v "AppLayout" | sed 's/[< ]//g' | head -n 1)
  fi
  # If it doesn't have a content component, leave it alone
  if [ -z "$CONTENT_COMP" ]; then
    echo "Skipping $f"
    continue
  fi
  
  # Rewrite the file
  PAGE_NAME=$(grep -oE "export default function [a-zA-Z0-9]+" "$f" | awk '{print $4}')
  IMPORT_LINE=$(grep "import $CONTENT_COMP" "$f")
  
  cat << INNER_EOF > "$f"
import React from 'react';
$IMPORT_LINE

export default function $PAGE_NAME() {
  return <$CONTENT_COMP />;
}
INNER_EOF
  echo "Updated $f"
done
