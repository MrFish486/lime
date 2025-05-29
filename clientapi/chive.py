import api.py
import time

"""
chive : a lime archive bot
                 -----
"""

l = lime("", "", "")

#while True:
if True:	
	with open("users.json", "w") as u:
		u.write(l.list_users())
	with open("pages.json", "w") as p:
		p.write(l.list_pages())
	time.sleep(100000)
