#!/usr/bin/nodejs
class user {
	constructor (username, password, reputation, accountcreationdate) {
		this.username            = username  ;
		this.password            = password  ;
		this.reputation          = reputation;
		this.accountcreationdate = new Date();
	}	
}

module.exports.user = user;
module.exports.rootuser = eval(require("fs").readFileSync(__dirname + "/data/rootuser.txt", "utf8"));
