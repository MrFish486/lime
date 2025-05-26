#!/usr/bin/nodejs
const express = require("express");
const cors    = require("cors");
const bp      = require("body-parser");
const fs      = require("fs");
const cp      = require("child_procss");

const custom = {};

custom.page = require("./page.js").page;
custom.user = require("./user.js").user;

var app = express();

var pages = [];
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
	return {status : "success"};
};

var load = () => {
	try {
		pages = JSON.parse(fs.readFileSync(__dirname + "/data/pages.json", "utf8"));
	} catch (e) {
		return {status : "fail", file : __dirname + "/data/pages.json", error : e};
	}
	try {
		users = JSON.parse(fs.readFileSync(__dirname + "/data/users.json", "utf8"));
	} catch (e) {
		return {status : "fail", file : __dirname + "/data/users.json", error : e};
	}
	return {status : "success"};
}

var log = msg => {
	console.log(`${new Date().toISOString()} (` + "\x1b[38;5;11mINFO" + "\x1b[0m" + `) ${msg}`);
}
