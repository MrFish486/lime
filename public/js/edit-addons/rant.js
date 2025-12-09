const rant = new EAM_addon ("rant.js", "Random casing",
	() => {
		document.getElementsByName("content")[0].addEventListener("keypress", rant.__mem.listen);
	},
	() => {
		document.getElementsByName("content")[0].removeEventListener("keypress", rant.__mem.listen);
	},
	{
		listen : e => {
			console.log("key")
			if (e.value != "Enter") {
				console.log("key, not enter")
				var t = document.getElementsByName("content")[0];
				var start = t.selectionStart, end = t.selectionEnd, c;
				if (Math.random() > 0.5) {
					c = e.key.toUpperCase();
				} else {
					c = e.key.toLowerCase();
				}
				t.value = t.value.substring(0, start) + c + t.value.substring(end);
				t.selectionStart = t.selectionEnd = start + 1;
				e.preventDefault();
				return false;
			}
		}
	}
);

__global_EAM_addons.push(rant);
