#!/bin/bash
mkdir data
mkdir data/uploads
touch data/about.txt
echo "{}" > data/pages.json
echo "{
	\"username\" : \"root\",
	\"password\" : \"$(cat /proc/sys/kernel/random/uuid)\",
	\"reputation\" : 1e300,
	\"id\" : 0
}" > data/rootuser.txt
echo "{\"data\":[]}" > data/uploads.json
echo "{}" > data/users.json
