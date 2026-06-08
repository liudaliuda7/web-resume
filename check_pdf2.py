import os, re

pdf_path = '/Users/tan/web/web-resume/zhang_Resume.pdf'
with open(pdf_path, 'rb') as f:
    content = f.read()

print('Is PDF:', content.startswith(b'%PDF'))
print('Has Tj:', b'Tj' in content)
print('Has TJ:', b'TJ' in content)
print('Has /Text:', b'/Text' in content)
print('Has /XObject:', b'/XObject' in content)

text = content.decode('latin-1', errors='ignore')
readable = re.findall(r'[A-Za-z0-9\s]{20,}', text)
print('Sample readable text:', readable[:10] if readable else 'None')
