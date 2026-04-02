import JSZip from "jszip";
export async function packageProjectAsZip(project) {
    const zip = new JSZip();
    for (const [path, content] of Object.entries(project.files)) {
        zip.file(`${project.projectName}/${path}`, content);
    }
    return zip.generateAsync({ type: "nodebuffer" });
}
//# sourceMappingURL=zip.js.map