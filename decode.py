import io
with io.open('backend/models_new.py', 'r', encoding='utf-16le') as fin:
    content = fin.read()
with io.open('backend/models.py', 'w', encoding='utf-8') as fout:
    fout.write(content.replace('\ufeff', ''))
