#!/usr/bin/nodejs
class page {
	constructor (title, repthresh, content, lastedit, creatorid) {
		this.title     = title     || "Unnamed page";
		this.repthresh = repthresh || 0             ;
		this.content   = content   || ""            ;
		this.lastedit  = lastedit  || {
			time   : new Date() * 1,
			userid : require("./user.js").rootuser.id
		};
		this.location  = "/page?name=" + title;
		this.editlocation = "/edit?name=" + title;
		this.creatorid = creatorid;
	}
	edit (user, content) {
		if (user.reputation >= this.repthresh) {
			this.content    = content;
			user.reputation += 1     ;
			this.lastedit   = {
				time   : new Date() * 1,
				userid : user.id
			}
			return true;
		}
		return false;
	}
}

module.exports.page = page;
