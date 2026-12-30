import type { ExpressionSpecification, Map as MapT } from "maplibre-gl";
import { AREA_NAMES } from "./areas";
import { tr } from "./lang";

/** Street and area names in the app's language. Our own areas use the names from the app, and a place without an English name keeps its local name. */
export function labelMap(m: MapT) {
  const field = tr<ExpressionSpecification>(["coalesce", ["get", "name:ar"], ["get", "name"]], ["match", ["coalesce", ["get", "name"], ""], ...Object.values(AREA_NAMES).flat(), ["coalesce", ["get", "name:en"], ["get", "name:latin"], ["get", "name"]]] as unknown as ExpressionSpecification);
  for (const id of ["road-names", "places"]) if (m.getLayer(id)) m.setLayoutProperty(id, "text-field", field);
}
