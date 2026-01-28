#!/bin/bash

read -p "Project path: " PROJECT_PATH

node ./js/project-dump.js "$PROJECT_PATH"
./generate-docs.sh

node ./js/md-html-converter.js