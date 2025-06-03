#!/usr/bin/nodejs
const express = require("express");
const cors    = require("cors");
const bp      = require("body-parser");
const fs      = require("fs");
const cp      = require("child_process");

const custom = {};
var banned = {};

custom.page = require("./page.js");
custom.user = require("./user.js");
custom.comment = require("./comment.js");

var app = express();

var pages = [custom.user.rootuser];
var users = [];

var save = () => {
	try {
		fs.writeFileSync(__dirname + "/data/pages.json", JSON.stringify(pages));
	} catch (e) {
		return {status : "fail", file : __dirname + "/data/pages.json", error : e};
	}
	try {
		fs.writeFileSync(__dirname + "/data/users.json", JSON.stringify(users));
	} catch (e) {
		return {status : "fail", file : __dirname + "/data/users.json", error : e};
	}
	try {
		fs.writeFileSync(__dirname + "/data/banned.json", JSON.stringify(banned));
	} catch (e) {
		return {status : "fail", file : __dirname + "/data/banned.json", error : e};
	}
	return {status : "success"};
};

var load = () => {
	try {
		let q = JSON.parse(fs.readFileSync(__dirname + "/data/pages.json", "utf8"))
		pages = q.map(e => {
			return new custom.page.page(e.title, e.repthresh, e.content, e.lastedit, e.creatorid, e.views, e.edits, e.comments || []);
		});
	} catch (e) {
		return {status : "fail", file : __dirname + "/data/pages.json", error : e};
	}
	try {
		users = JSON.parse(fs.readFileSync(__dirname + "/data/users.json", "utf8")).map(e => {
			return new custom.user.user(e.username, e.password, e.reputation, e.accountcreationdate, e.id, e.special);
		});
	} catch (e) {
		return {status : "fail", file : __dirname + "/data/users.json", error : e};
	}
	try {
		banned = JSON.parse(fs.readFileSync(__dirname + "/data/banned.json", "utf8"));
	} catch (e) {
		return {status : "fail", file : __dirname + "/data/banned.json", error : e};
	}
	return {status : "success"};
}

var update = () => {
	log("UPDATE");
	save();
	cp.exec("git pull");
	cp.exec("npm i");
	setTimeout(() => {
		cp.spawn(process.argv.shift(), process.argv, {
			cwd : process.cwd(),
			detached : true,
			stdio : "inherit"
		});
		log("Killing self... bleh.");
		process.exit();
	});
};

var log = msg => {
	console.log(`${new Date().toISOString()} (` + "\x1b[1;38;5;11mINFO" + "\x1b[0m" + `) ${msg}`);
};

try {
	log(JSON.stringify(load()));
} catch (e) {
	log("Fail while loading : " + e);
}

setInterval(() => {
	log("Cleaner run start");
	for (let i = 0; i < pages.length; i ++) {
		if (pages[i].content == "") {
			log("Cleaner removed page '" + pages[i].title + "'");
			pages.splice(i, 1);
			i --;
		}
	}
	log("Cleaner run end");
}, 3600000);

app.use(bp.json({limit : "10mb"}));
app.use(cors());
app.use(bp.urlencoded({extended : true}));
app.use(express.static(__dirname + "/public"));
app.set("view engine", "ejs");
app.set("trust proxy", true);

app.get("/", (req, res) => {
	if (Object.keys(banned).includes(req.ip)) {
		res.status(403).send(banned[req.ip]);
		return;
	}
	res.render("index");
});
app.get("/register", (req, res) => {
	if (Object.keys(banned).includes(req.ip)) {
		res.status(403).send(banned[req.ip]);
		return;
	}
	res.render("register");
});
app.post("/register", (req, res) => {
	if (Object.keys(banned).includes(req.ip)) {
		res.status(403).send(banned[req.ip]);
		return;
	}
	if (users.map(e => e.username).includes(req.body.username)) {
		res.status(409).render("generalerror", {title : "409 Conflict", error : "Resource already created."});
	} else {
		users.push(new custom.user.user(req.body.username, req.body.password, 0));
		res.redirect("/");
	}
});
app.get("/all", (req, res) => {
	if (Object.keys(banned).includes(req.ip)) {
		res.status(403).send(banned[req.ip]);
		return;
	}
	res.render("all", {users : users, pages : pages});
});
app.get("/acknowledgements", (req, res) => {
	if (Object.keys(banned).includes(req.ip)) {
		res.status(403).send(banned[req.ip]);
		return;
	}
	res.render("acknowledgements");
});
app.get("/api/rand", (req, res) => {
	if (Object.keys(banned).includes(req.ip)) {
		res.status(403).send(banned[req.ip]);
		return;
	}
	res.redirect((pages[Math.floor(Math.random() * pages.length)] || {location: "/"}).location);
});
app.get("/api/list/users", (req, res) => {
	if (Object.keys(banned).includes(req.ip)) {
		res.status(403).send(banned[req.ip]);
		return;
	}
	res.json(users.map(e => {return {"username": e.username, "reputation": e.reputation, "accountcreationdate": e.accountcreationdate, "id": e.id}}));
});
app.get("/api/list/pages", (req, res) => {
	if (Object.keys(banned).includes(req.ip)) {
		res.status(403).send(banned[req.ip]);
		return;
	}
	res.json(pages);
});
app.get("/api/search", (req, res) => {
	if (Object.keys(banned).includes(req.ip)) {
		res.status(403).send(banned[req.ip]);
		return;
	}
	res.json({titlematches : pages.filter(e => e.title.includes(req.query.q)), contentmatches : pages.filter(e => e.content.toLowerCase().includes(req.query.q.toLowerCase()))});
});
app.post("/api/queryaccount", (req, res) => {
	if (Object.keys(banned).includes(req.ip)) {
		res.status(403).send(banned[req.ip]);
		return;
	}
	if (users[users.map(e => e.username).indexOf(req.body.username)]) {
		if (users[users.map(e => e.username).indexOf(req.body.username)].password == req.body.password) {
			res.json({code : 0, message : "Authentication succeeded."});
		} else {
			res.json({code : 2, message : "Incorrect password."});
		}
	} else {
		res.json({code : 1, message : "Account doesn't exist."});
	}
});
app.get("/search", (req, res) => {
	if (Object.keys(banned).includes(req.ip)) {
		res.status(403).send(banned[req.ip]);
		return;
	}
	res.render("search");
});
app.get("/searchres", (req, res) => {
	if (Object.keys(banned).includes(req.ip)) {
		res.status(403).send(banned[req.ip]);
		return;
	}
	res.render("searchres", {titlematches : pages.filter(e => e.title.includes(req.query.q)), contentmatches : pages.filter(e => e.content.toLowerCase().includes(req.query.q.toLowerCase()))});
});
app.get("/page", (req, res) => {
	if (Object.keys(banned).includes(req.ip)) {
		res.status(403).send(banned[req.ip]);
		return;
	}
	if (!pages.map(e => e.title).includes(req.query.name)) {
		res.status(404).render("404", {page : req.url});
	} else {
		pages[pages.map(e => e.title).indexOf(req.query.name)].views ++;
		res.render("page", {page : pages[pages.map(e => e.title).indexOf(req.query.name)], users : users});
	}
});
app.get("/edit", (req, res) => {
	if (Object.keys(banned).includes(req.ip)) {
		res.status(403).send(banned[req.ip]);
		return;
	}
	if (!pages.map(e => e.title).includes(req.query.name)) {
		res.status(404).render("404", {page : req.url});
	} else {
		res.render("edit", {page : pages[pages.map(e => e.title).indexOf(req.query.name)]});
	}
});
app.post("/edit", (req, res) => {
	if (Object.keys(banned).includes(req.ip)) {
		res.status(403).send(banned[req.ip]);
		return;
	}
	if (!pages.map(e => e.title).includes(req.query.name)) {
		res.status(404).render("404", {page : req.url});
	} else {
		if (!users[users.map(e => e.username).indexOf(req.body.username)]) {
			res.status(404).render("generalerror", {title : "404 Resource not found", error : "There is no account with the username '" + req.body.username + "'"});
			return;
		}
		if (users[users.map(e => e.username).indexOf(req.body.username)].password == req.body.password) {
			if (!pages[pages.map(e => e.title).indexOf(req.query.name)].edit(users[users.map(e => e.username).indexOf(req.body.username)], req.body.content)) {
				res.status(403).render("generalerror", {error : "Edit did not get published. You likely do not have enough reputation to edit this article.", title : "403 Authorization error"});
			} else {
				res.redirect("/page?name=" + req.query.name);
			}
		} else {
			res.status(401).render("401");
		}
	}
});
app.get("/newpage", (req, res) => {
	if (Object.keys(banned).includes(req.ip)) {
		res.status(403).send(banned[req.ip]);
		return;
	}
	res.render("newpage");
});
app.post("/newpage", (req, res) => {
	if (Object.keys(banned).includes(req.ip)) {
		res.status(403).send(banned[req.ip]);
		return;
	}
	if (pages.map(e => e.title).includes(req.body.title)) {
		res.status(409).render("generalerror", {title : "409 Conflict", error : "Resource already created."});
	} else {
		if (!users[users.map(e => e.username).indexOf(req.body.username)]) {
			res.status(404).render("generalerror", {title : "404 Resource not found", error : "There is no account with the username '" + req.body.username + "'"});
			return;
		} else if (users[users.map(e => e.username).indexOf(req.body.username)].password == req.body.password) {
			if (users[users.map(e => e.username).indexOf(req.body.username)].reputation < req.body.repthresh) {
				res.status(401).render("generalerror", {title : "401 Authentication falure", error : "You tried to create an article with a repthresh greater than your reputation"});
			} else {
				pages.push(new custom.page.page(req.body.title, req.body.repthresh, "", {time : new Date() * 1, userid : users[users.map(e => e.username).indexOf(req.body.username)].id}, users[users.map(e => e.username).indexOf(req.body.username)].id, 0, 0));
				res.redirect(pages[pages.length - 1].location);
			}
		} else {
			res.status(401).render("401");
		}
	}
});
app.post("/comment", (req, res) => {
	if (Object.keys(banned).includes(req.ip)) {
		res.status(403).send(banned[req.ip]);
		return;
	}
	if (!users[users.map(e => e.username).indexOf(req.body.username)]) {
		res.status(404).render("generalerror", {title : "404 Resource not found", error : "There is no account with the username '" + req.body.username + "'"});
		return;
	} else if (!pages.map(e => e.title).includes(req.query.name)) {
		res.status(404).render("generalerror", {title : "404 Resource not found", error : "The page '" + req.query.name + "' doesn't exist."});
	} else if (users[users.map(e => e.username).indexOf(req.body.username)].password == req.body.password) {
		pages[pages.map(e => e.title).indexOf(req.query.name)].comments.push(new custom.comment.comment(users[users.map(e => e.username).indexOf(req.body.username)].id, req.body.content));
		res.redirect(pages[pages.map(e => e.title).indexOf(req.query.name)].location);
	} else {
		res.status(401).render("401");
	}
});
app.get("/user", (req, res) => {	
	if (Object.keys(banned).includes(req.ip)) {
		res.status(403).send(banned[req.ip]);
		return;
	}
	if (!users[users.map(e => e.username).indexOf(req.query.name)]) {
		res.status(404).render("generalerror", {title : "404 Resource not found", error : "The user '" + req.query.name + "' doesn't exist."});
	} else {
		res.render("user", {user : users[users.map(e => e.username).indexOf(req.query.name)]});
	}
});
app.get("/admin", (req, res) => {
	if (Object.keys(banned).includes(req.ip)) {
		res.status(403).send(banned[req.ip]);
		return;
	}
	res.render("admin");
});
app.post("/admin", (req, res) => {
	if (Object.keys(banned).includes(req.ip)) {
		res.status(403).send(banned[req.ip]);
		return;
	}
	if (req.body.key == custom.user.rootuser.password) {
		res.send(eval(req.body.script || ""));
	}
});
app.use((req, res) => {
	if (Object.keys(banned).includes(req.ip)) {
		res.status(403).send(banned[req.ip]);
		return;
	}
	res.status(404).render("404", {page : req.url});
});

app.listen(8004);
