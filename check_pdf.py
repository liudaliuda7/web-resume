import os

pdf_path = '/Users/tan/web/web-resume/zhang_Resume.pdf'
if os.path.exists(pdf_path):
    print('File exists, size:', os.path.getsize(pdf_path))
    with open(pdf_path, 'rb') as f:
        content = f.read()
    begin = b'___RESUME_DATA_BEGIN___'
    end = b'___RESUME_DATA_END___'
    if begin in content:
        print('BEGIN marker found in raw bytes')
        idx1 = content.find(begin)
        idx2 = content.find(end)
        if idx2 > idx1:
            print('END marker found, distance:', idx2 - idx1)
            snippet = content[idx1:min(idx1+200, idx2)]
            print('Snippet:', snippet)
    else:
        print('BEGIN marker NOT found in raw bytes')
        text = content.decode('latin-1', errors='ignore')
        if '___RESUME_DATA_BEGIN___' in text:
            print('Found in decoded text')
        else:
            print('Not found in decoded text either')
else:
    print('File not found')
