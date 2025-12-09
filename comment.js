#!/usr/bin/nodejs
class comment {
	constructor (userid, content) {
		this.content = content || "(Blank comment)";
		this.userid =  userid  || 0                ;
	}
}

module.exports.comment = comment;
