import fs from 'fs';
let html = fs.readFileSync('index.html', 'utf8');

const sizeSelect = `
              <!-- Size Selector -->
              <select id="iconSizeSelect" class="search-engine-select" style="margin-left: 8px;" title="Icon Size">
                <option value="small">Small</option>
                <option value="medium" selected>Medium</option>
                <option value="large">Large</option>
              </select>
            </div>
          </div>
`;

html = html.replace(/<\/button>\s*<\/div>\s*<\/div>\s*<!-- Right Action Buttons -->/s, sizeSelect + '          <!-- Right Action Buttons -->');
fs.writeFileSync('index.html', html);
