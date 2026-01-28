#!/bin/bash
# Mac-compatible script to generate Markdown docs + Mermaid diagrams + embedded images

set -e

PROJECT_PATH=$(pwd)
DUMP_FILE="project-dump.txt"
DOCS_DIR="generated/docs"
DIAG_DIR="generated/diagrams"
PROMPTS_DIR="prompts"

mkdir -p "$DOCS_DIR"
mkdir -p "$DIAG_DIR"

# 1. Dump project
node ./js/project-dump.js "$PROJECT_PATH"

# 2. Generate Markdown docs from prompts
for f in "$PROMPTS_DIR"/*.prompt; do
    base="$(basename "$f" .prompt)"
    out="$DOCS_DIR/$base.md"
    echo "Generating $out ..."

    # Build input for Ollama
    (
        # Force pure Markdown output
        echo "INSTRUCTIONS: Output ONLY Markdown. Do not summarize, do not explain, do not add chat text."
        sed 's/{{CODE}}//g' "$f"
        echo "CODEBASE START"
        cat "$DUMP_FILE"
        echo "CODEBASE END"
    ) | ollama run llama3:latest > "$out"

    echo "Extracting Mermaid diagrams from $out ..."

    idx=1
    in_block=false
    tmp=""
    new_md=""

    while IFS= read -r line; do
        if [[ "$line" == '```mermaid' ]]; then
            in_block=true
            tmp=""
            continue
        fi

        if [[ "$line" == '```' && "$in_block" = true ]]; then
            in_block=false
            if [[ -n "$tmp" ]]; then
                mmd_file="$DIAG_DIR/${base}-${idx}.mmd"
                png_file="$DIAG_DIR/${base}-${idx}.png"

                echo "$tmp" > "$mmd_file"
                mmdc -i "$mmd_file" -o "$png_file"

                # embed PNG using relative path
                new_md+=$'\n'"![Diagram ${idx}](${png_file})"$'\n\n'
                idx=$((idx+1))
            fi
            continue
        fi

        if [[ "$in_block" = true ]]; then
            tmp+="$line"$'\n'
            continue
        fi

        new_md+="$line"$'\n'
    done < "$out"

    # overwrite markdown with embedded images
    printf "%s" "$new_md" > "$out"
    echo "Updated $out with diagrams."
done

# 3. Create README.md in docs
readme="$DOCS_DIR/README.md"
echo "# Project Documentation" > "$readme"
for f in "$PROMPTS_DIR"/*.prompt; do
    base="$(basename "$f" .prompt)"
    echo "- [$base]($base.md)" >> "$readme"
done

echo "All done. Markdown docs with diagrams generated in $DOCS_DIR."
