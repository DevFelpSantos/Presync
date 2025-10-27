import sqlite3
p=r"C:\Users\maxwe\Documents\Maxwell\FACULDADE\Semestre_06\Gestão de Produto\presenca_project\db.sqlite3"
conn=sqlite3.connect(p)
c=conn.cursor()
print('Before:')
for row in c.execute("SELECT id, app, name FROM django_migrations ORDER BY id"):
    print(row)
# Delete admin 0001_initial
c.execute("DELETE FROM django_migrations WHERE app='admin' AND name='0001_initial'")
conn.commit()
print('\nAfter deletion:')
for row in c.execute("SELECT id, app, name FROM django_migrations ORDER BY id"):
    print(row)
conn.close()
