#!/usr/bin/nodejs
class user {
	constructor (username, password, reputation, accountcreationdate, id) {
		this.username            = username  ;
		this.password            = password  ;
		this.reputation          = reputation;
		this.accountcreationdate = new Date();
		this.id                  = id || require("uuid").v4();
	}	
}

module.exports.user = user;
module.exports.rootuser = eval(require("fs").readFileSync(__dirname + "/data/rootuser.txt", "utf8"));
