#!/usr/bin/nodejs
class page {
	constructor (title, repthresh, content, lastedit, creatorid, views, edits, comments, seealso) {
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
		this.views = views || 0;
		this.edits = edits || 0;
		this.comments = comments || [];
		this.seealso = seealso || "";
	}
	edit (user, content, seealso) {
		if (user.reputation >= this.repthresh) {
			this.content    = content;
			this.seealso    = seealso;
			user.reputation += 1     ;
			this.lastedit   = {
				time   : new Date() * 1,
				userid : user.id
			}
			this.edits ++;
			return true;
		}
		return false;
	}
}

module.exports.page = page;
