<script module>
	export const metadata = {
		title: "Reverse Engineering a \"Secure\" Exam Browser",
		date: "2026-04-30",
		tag: "reverse engineering",
		summary: "i sure love RCE'ing myself"
	};
</script>

<script>
	import Image from "$lib/Image.svelte";

	import appStructure from "./doselect/app_structure.png";
	import unpackedFiles from "./doselect/unpacked_files.png";
	import hotkeyScripts from "./doselect/hotkey_scripts.png";
	import ahkBlocking from "./doselect/ahk_blocking.png";
	import sinisterHandler from "./doselect/sinister_handler.png";
	import bypass from "./doselect/bypass.png";
</script>

<h2>Introduction</h2>
<p>Recently, I was invited to take a online coding assessment, which required installing an exam browser to lock down your system.</p>
<p>Pretty understandable, considering the rampant cheating going on lately, so I completely support the idea, however...</p>

<h2>Unpacking</h2>
<p>I prefer to audit any random software I run on my PC, especially if its main goal is something that could be considered "malicious". Let's unpack the browser to see what it's doing.</p>
<Image src={appStructure} alt="DoSelect app directory structure"/>

<p>Seems to be a fairly standard electron app, so should be easy to unpack and examine.</p>
<pre>
	cd C:\Users\User\AppData\Local\Programs\doselect-secure-browser\resources
	npx asar extract .\app.asar unpacked
</pre>

<p>After unpacking, we get this, which is... concerning.</p>
<Image src={unpackedFiles} alt="Unpacked Electron app files"/>

<p>First of all, they seem to have included a confidential internal company document in here. Inside the binary of a publicly available app... won't be discussing those here though.</p>
<p>There's also a Dockerfile and a couple of READMEs that obviously shouldn't be here, but nonetheless, nothing too interesting there.</p>

<h2>Examining the Browser</h2>
<p>Well, let's get onto the actual examination though. Checking the utilApps folder reveals how they're blocking keystrokes like Alt+Tab, or switching Virtual Desktops.</p>
<Image src={hotkeyScripts} alt="Hotkey Blocking scripts"/>
<p><i>For whatever reason, they seem to have also accidentally included the AutoHotkey compiler in here, which they don't disclose, so this technically goes against the GNU GPL v2 license, but whatever.</i></p>
<p>On Windows, they use 2 compiled AutoHotkey scripts, one for disabling the hotkeys, and one that reverts the changes on exit.</p>
<Image src={ahkBlocking} alt="AutoHotkey blocking script (looks LLM-generated...)"/>
<p>On linux systems, they choose to use the approach of using a custom xmodmap file for blocking hotkeys, which is fine, but has the same issue of persisting in case of an app crash until a reboot. They block individual keys here though which is more extreme than blocking hotkeys. </p>

<h2>The <i>Real</i> Problem</h2>
<p>Well, the index.js looks fairly standard at first glance. It checks if you have a compatible OS, runs the hotkey disabling script depending on your OS, and then opens the browser.</p>
<p>Then you look closer and it's doing something that's kinda dangerous. This handler in particular:</p>
<Image src={sinisterHandler} alt="Sinister event handler"/>
<p>On receiving this 'CONFIGURE' event, it executes commands from the server on your PC, remotely. This is... essentially the definition of remote code execution, and they have ZERO protections in place, nothing is verified before running.</p>
<p>They most likely do this so they can remotely update the commands to run without having to push an update to the browser, but wow. Here's the 4 commands I discovered during my usage by logging them:</p>
<ul>
<li>The first one (CONFIGURE_APPS) checks if any apps from a specific blacklist are running in the background. They check for names like "ChatGPT", "Discord", and "OBS". It's not like you could just rename a .exe file, right?</li>
<li>The second one (CONFIGURE_DISPLAY) checks if you have more than one monitor enabled.</li>
<li>The third one (NOTIFICATION) checks if notifications are enabled. This seems to be broken on certain versions of Windows 11 and always reports you to be "cheating", since the registry key they check seems to not be updated on new Windows 11 versions, and doesn't even exist on my Windows 10 PC.</li>
<li>The last one (BLOCK_GESTURES) was intended to block the 3-finger and 4-finger gestures for switching apps or desktops, but they did it by modifying the registry. They seem to have disabled it since it was clearly a pretty bad idea.</li>
</ul>

<h2>How bad is this?</h2>
<p>Well, it's not as bad as I made it sound, but doing it this way doesn't make it any easier to bypass their "security". In fact, you can do it pretty trivially by modifying the command handler like so, just to return the expected values:</p>
<Image src={bypass} alt={"Bypassing the \"security\""}/>

<h2>Conclusion</h2>
<p>What mainly irks me is the incredibly naive approach they're using, it's like they lack all concept of "secure software development" and just think "well that seems to work, whatever now".</p>
<p>What is gonna come of this? If I had to take a guess, at most, they'll just obfuscate their browser's code to shove the issue under the rug. And hopefully get rid of those confidential documents at least...</p>