const __global_EAM_addons = [];
class EAM_addon {
	constructor (name, description, enable, disable, __mem) {
		this.name        = name        || "Unnamed addon"   ;
		this.description = description || "(No description)";
		this.enable      = enable      || (() => {})        ;
		this.disable     = disable     || (() => {})        ;
		this.__mem       = __mem       || {}                ;
	}
}
const EAM = (addons, domlocation) => {
	EAM.states = [];
	EAM.addons = addons;
	if (!Array.isArray(addons)) {
		document.write("critical EAM fail, code 1");
	}
	if (addons.length == 0) {
		return;
	}
	for (let i = 0; i < addons.length; i ++) {
		domlocation.innerHTML += `
		<div class='area' id='EAM-addoncontainer-${i}'>
			<a>Name        : ${addons[i].name}</a><br>
			<a>Description : ${addons[i].description}</a><br>
			<a>Switch      : </a><button id='EAM-addonbutton-${i}' class='searchbutton' onclick='EAM.toggle(${i})'>Enable</button>
		</div>`
		EAM.states.push(false);
	};
	EAM.toggle = e => {
		if (EAM.states[e] == true) {
			document.getElementById("EAM-addoncontainer-" + e).classList.remove("areas");
			document.getElementById("EAM-addonbutton-" + e).innerText = "enable";
			EAM.states[e] = false;
			EAM.addons[e].disable();
			
		} else if (EAM.states[e] == false) {
			document.getElementById("EAM-addoncontainer-" + e).classList.add("areas");
			document.getElementById("EAM-addonbutton-" + e).innerText = "disable";
			EAM.states[e] = true;
			EAM.addons[e].enable();
		}
	}
};
