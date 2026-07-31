import pathlib
p = pathlib.Path('assets/main-F9GvBGcq.js')
text = p.read_text(encoding='utf-8')
for label in ['Coverage','Couverture','التغطية']:
    idx = text.find(f'coverage:{{label:"{label}"')
    print('label', label, 'idx', idx)
    if idx != -1:
        start = text.find('cities:[', idx)
        end = text.find(']', start)
        print(text[start:end+1])
idx = text.find('const u={"Algiers"')
print('mapping idx', idx)
print(text[idx:idx+800])
