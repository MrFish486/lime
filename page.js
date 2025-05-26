#!/usr/bin/nodejs
class page {
	constructor (title, repthresh, content, lastedit) {
		this.title     = title     || "Unnamed page";
		this.repthresh = repthresh || 0             ;
		this.content   = content   || ""            ;
		this.lastedit  = lastedit  || {
			time : new Date() * 1,
			user : require("./user.js").rootuser
		};
	}
	edit (user, content) {
		if (user.reputation >= this.repthresh) {
			this.content    = content;
			user.reputation += 1     ;
			this.lastedit   = {
				time : new Date() * 1,
				user : user
			}
		}
	}
}

module.exports.page = page;
