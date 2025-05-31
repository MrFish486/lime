const notab = new EAM_addon ("notab.js", "Changes behavior of <span class='code'>tab</span> key to indentation", () => {
		document.getElementsByName("content")[0].addEventListener("keydown", notab.__mem.listen);
	},
	() => {
		document.getElementsByName("content")[0].removeEventListener("keydown", notab.__mem.listen);
	},
	{
		listen : e => {
			if (e.keyCode == 9) {
				var t = document.getElementsByName("content")[0]
				var start = t.selectionStart, end = t.selectionEnd;
				t.value = t.value.substring(0, start) + "\t" + t.value.substring(end);
				t.selectionStart = t.selectionEnd = start + 1;
				e.preventDefault();
				return false;
			}
		}
	}
);

__global_EAM_addons.push(notab);
