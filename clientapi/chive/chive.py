import time
import json
import sys
import os

sys.path.append(os.getcwd() + "/..")

import api

"""
chive : a lime archive bot
                 -----
"""

l = api.lime("http://73.223.68.236:8004/", "archive_bot", "chive")

#while True:
if True:	
	with open("./data/users.json", "w") as u:
		u.write(json.dumps(l.list_users()))
	with open("./data/pages.json", "w") as p:
		p.write(json.dumps(l.list_pages()))
	time.sleep(60)
