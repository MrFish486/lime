#!/usr/bin/nodejs
class user {
	constructor (username, password, reputation, accountcreationdate, id, special) {
		this.username            = username                         ;
		this.password            = password                         ;
		this.reputation          = reputation                       ;
		this.accountcreationdate = accountcreationdate || new Date();
		this.id                  = id || require("uuid").v4()       ;
		this.special             = special || false                 ;
		this.location            = "/user?name=" + username         ;
	}
}

module.exports.user = user;
let found = JSON.parse(require("fs").readFileSync(__dirname + "/data/rootuser.txt", "utf8"));
module.exports.rootuser = new user(found.username, found.password, found.reputation, found.accountcreationdate, found.id, found.special);
