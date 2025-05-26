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
	}
}  
