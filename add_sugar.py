import sys

# Modify models.py
with open('backend/models.py', 'r') as f:
    content = f.read()
content = content.replace("weight = Column(Float)", "weight = Column(Float)\n    sugar_level = Column(Float, nullable=True)")
with open('backend/models.py', 'w') as f:
    f.write(content)

# Modify schemas.py
with open('backend/schemas.py', 'r') as f:
    s_content = f.read()
s_content = s_content.replace("weight: float", "weight: float\n    sugar_level: Optional[float] = None")
with open('backend/schemas.py', 'w') as f:
    f.write(s_content)

print("done")
