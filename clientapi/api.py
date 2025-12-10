import requests

def singleton(class_):
	instances = {}
	def getinstance(*args, **kwargs):
		if class_ not in instances:
			instances[class_] = class_(*args, **kwargs)
		return instances[class_]
	return getinstance

@singleton
class lime:
	def __init__(self, url : str, username : str, password : str):
		"""
		Lime api! It can be used to automate features on lime.

		url      : the url of the lime server, including the port if not 80
		username : your Lime username
		password : your Lime password
		"""
		x = requests.post(url = url + "/api/queryaccount", data = {"username" : username, "password" : password});
		assert x.json()["code"] == 0, "Incorrect credentials : " + x.json()["message"]
		self.url = url
		self.username = username
		self.password = password
	def list_users(self):
		"""
		Get a list of all users
		"""
		x = requests.get(url = self.url + "/api/list/users", params = {})
		return x.json()
	def list_pages(self):
		"""
		Get a list of all pages
		"""
		x = requests.get(url = self.url + "/api/list/pages", params = {})
		return x.json()
	def search(self, query : str):
		"""
		Perform a search query

		query : the keyword to be searched for
		"""
		x = requests.get(url = self.url + "/api/search?q=" + query, params = {})
		return x.json()
	def edit(self, pagename : str, content : str, seealso : str):
		"""
		Edit an existing page

		content  : the new content of the page
		pagename : the name of the page to be edited
		seealso  : the see also page of the article
		"""
		x = requests.post(url = self.url + "/edit?name=" + pagename, data = {"username" : self.username, "password" : self.password, "content" : content, "seealso" : seealso})
		return x.text
	def newpage(self, title : str, repthresh : int):
		"""
		Create a new page.

		title     : the title of the page to be created
		repthresh : the reputation required to edit the page (must be lower than the creator's reputation)
		"""
		x = requests.post(url = self.url + "/newpage", data = {"username" : self.username, "password" : self.password, "title" : title, "repthresh" : repthresh})
		return x.status_code == 200
