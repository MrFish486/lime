#!/usr/bin/nodejs
const express = require("express");
const cors    = require("cors");
const bp      = require("body-parser");
const fs      = require("fs");
const cp      = require("child_process");
const multer  = require("multer");

const custom = {};
var banned = {};
var about = "";

custom.page = require("./page.js");
custom.user = require("./user.js");
custom.comment = require("./comment.js");

var app = express();
var user_uploads = multer({dest : __dirname + "/data/uploads"});

var pages   = [];
var users   = [custom.user.rootuser];
var uploads = [];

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
	try {
		fs.writeFileSync(__dirname + "/data/uploads.json", JSON.stringify({data : uploads}));
	} catch (e) {
		return {status : "fail", file : __dirname + "/data/uploads.json", error : e};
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
	try {
		about = fs.readFileSync(__dirname + "/data/about.txt", "utf8");
	} catch (e) {
		return {status : "fail", file : __dirname + "/data/about.txt", error : e};
	}
	try {
		uploads = JSON.parse(fs.readFileSync(__dirname + "/data/uploads.json", "utf8")).data;
	} catch (e) {
		return {status : "fail", file : __dirname + "/data/uploads.json", error : e};
	}
	return {status : "success"};
}

var update = () => {
	log("Starting update.", 1);
	save();
	log("Pages saved.", 1);
	cp.exec("git pull");
	log("Code pulled", 1);
	cp.exec("npm i");
	log("Modules installed", 1);
	setTimeout(() => {
		cp.spawn(process.argv.shift(), process.argv, {
			cwd : process.cwd(),
			detached : true,
			stdio : "inherit"
		});
		log("New process configured, killing self.", 1);
		process.exit();
	});
};

var log = (msg, priority) => {
	priority = priority || 0;
	let p = {
		0 : "\x1b[1;38;5;81mINFO",
		1 : "\x1b[1;38;5;208mWARN",
		2 : "\x1b[1;38;5;124mBAD!"
	}
	console.log(`${new Date().toISOString()} (${p[priority]}\x1b[0m) ${msg}`);
};

try {
	log(JSON.stringify(load()));
} catch (e) {
	log("Fail while loading : " + e, 2);
}

setInterval(() => {
	log("Starting cleaner.");
	for (let i = 0; i < pages.length; i ++) {
		let flag = false;
		for (let e = 0; e < pages[i].comments.length; e ++) {
			if (pages[i].comments[e].content == "@REPORT" && users.filter(q => q.id == pages[i].comments[e].userid)[0].id == users[0].id) flag = true;
		}
		if (pages[i].content == "") {
			log("Removed page '" + pages[i].title + "' because it is empty.");
			pages.splice(i, 1);
			i --;
		} else if (flag) {
			log("Removed page '" + pages[i].title + "' because it was flagged by the root user.", 1);
			pages.splice(i, 1);
			i --;
		}
	}
	log("Cleaner finished.");
}, 3600000);


app.use(bp.json({limit : "10mb"}));
app.use(cors());
app.use(bp.urlencoded({extended : true}));
app.use(express.static(__dirname + "/public"));
app.use("/uploads/", express.static(__dirname + "/data/uploads"));
app.set("view engine", "ejs");
app.set("trust proxy", true);

app.use((req, res, next) => {
	if (Object.keys(banned).includes(req.ip)) {
		res.status(403).send(banned[req.ip]);
	} else {
		next();
	}
});

app.get("/", (req, res) => {
	res.render("index");
});
app.get("/register", (req, res) => {
	res.render("register");
});
app.post("/register", (req, res) => {
	if (users.map(e => e.username).includes(req.body.username)) {
		res.status(409).render("generalerror", {title : "409 Conflict", error : "Resource already created."});
	} else {
		users.push(new custom.user.user(req.body.username, req.body.password, 0));
		res.redirect("/");
	}
});
app.get("/all", (req, res) => {
	res.render("all", {users : users, pages : pages});
});
app.get("/acknowledgements", (req, res) => {
	res.render("acknowledgements");
});
app.get("/api/rand", (req, res) => {
	res.redirect((pages[Math.floor(Math.random() * pages.length)] || {location: "/"}).location);
});
app.get("/api/list/users", (req, res) => {
	res.json(users.map(e => {return {"username": e.username, "reputation": e.reputation, "accountcreationdate": e.accountcreationdate, "id": e.id}}));
});
app.get("/api/list/pages", (req, res) => {
	res.json(pages);
});
app.get("/api/search", (req, res) => {
	res.json({titlematches : pages.filter(e => e.title.includes(req.query.q)), contentmatches : pages.filter(e => e.content.toLowerCase().includes(req.query.q.toLowerCase()))});
})
app.post("/api/queryaccount", (req, res) => {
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
	res.render("search");
});
app.get("/searchres", (req, res) => {
	res.render("searchres", {titlematches : pages.filter(e => e.title.toLowerCase().includes(req.query.q.toLowerCase())), contentmatches : pages.filter(e => e.content.toLowerCase().includes(req.query.q.toLowerCase()))});
});
app.get("/page", (req, res) => {
	if (!pages.map(e => e.title).includes(req.query.name)) {
		res.status(404).render("404", {page : req.url});
	} else {
		pages[pages.map(e => e.title).indexOf(req.query.name)].views ++;
		res.render("page", {page : pages[pages.map(e => e.title).indexOf(req.query.name)], users : users});
	}
});
app.get("/edit", (req, res) => {
	if (!pages.map(e => e.title).includes(req.query.name)) {
		res.status(404).render("404", {page : req.url});
	} else {
		res.render("edit", {page : pages[pages.map(e => e.title).indexOf(req.query.name)]});
	}
});
app.post("/edit", (req, res) => {
	if (!pages.map(e => e.title).includes(req.query.name)) {
		res.status(404).render("404", {page : req.url});
	} else {
		if (!users[users.map(e => e.username).indexOf(req.body.username)]) {
			res.status(404).render("generalerror", {title : "404 Resource not found", error : "There is no account with the username '" + req.body.username + "'"});
			return;
		}
		if (users[users.map(e => e.username).indexOf(req.body.username)].password == req.body.password) {
			if (!pages[pages.map(e => e.title).indexOf(req.query.name)].edit(users[users.map(e => e.username).indexOf(req.body.username)], req.body.content, req.body.seealso)) {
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
	res.render("newpage");
});
app.post("/newpage", (req, res) => {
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
	if (!users[users.map(e => e.username).indexOf(req.query.name)]) {
		res.status(404).render("generalerror", {title : "404 Resource not found", error : "The user '" + req.query.name + "' doesn't exist."});
	} else {
		res.render("user", {user : users[users.map(e => e.username).indexOf(req.query.name)]});
	}
});
app.get("/about", (req, res) => {
	res.render("about", {content : about});
});
app.get("/admin", (req, res) => {
	if (req.ip == "::1") {
		res.render("admin");
	} else {
		res.status(404).render("404", {page : req.url});
	}
});
app.post("/admin", (req, res) => {
	if (req.ip == "::1") {
		res.render("admin");
		if (req.body.key == custom.user.rootuser.password) {
			res.send(eval(req.body.script || ""));
		}
	} else {
		res.status(404).render("404", {page : req.url});
	}
});
app.get("/save", (req, res) => {
	if (req.ip == "::1") {
		save();
		log("Loopback save", 1);
	}
	res.status(404).render("404", {page : req.url});
});
app.get("/upload", (req, res) => {
	res.render("uploadfile", {uploads : uploads});
});
app.post("/upload", user_uploads.single("content"), (req, res) => {
	if (req.file) {
		uploads.push({kb : req.file.size / 1000, name : req.file.originalname, path : "/uploads/" + req.file.filename});
	}
	res.redirect("/upload");
});
app.use((req, res) => {
	res.status(404).render("404", {page : req.url});
});

app.listen(8004);
