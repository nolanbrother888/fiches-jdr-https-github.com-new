// Lecture des champs d'un PDF remplissable (fiche D&D officielle, export D&D Beyond, fiches FR…)
// Chargé à part, seulement quand on importe un PDF.
import { PDFDocument, PDFTextField, PDFCheckBox, PDFDropdown, PDFRadioGroup } from "pdf-lib";

async function champs(buf) {
  const doc = await PDFDocument.load(buf, { ignoreEncryption: true, updateMetadata: false });
  let form;
  try { form = doc.getForm(); } catch (e) { return []; }
  const L = [];
  for (const f of form.getFields()) {
    let val = "";
    try {
      if (f instanceof PDFTextField) val = f.getText() || "";
      else if (f instanceof PDFCheckBox) val = f.isChecked();
      else if (f instanceof PDFDropdown) val = (f.getSelected() || []).join(", ");
      else if (f instanceof PDFRadioGroup) val = f.getSelected() || "";
    } catch (e) { val = ""; }
    L.push({ nom: f.getName(), val });
  }
  return L;
}

window.JDRPdf = { champs };
