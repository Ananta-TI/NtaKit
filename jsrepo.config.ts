import { defineConfig } from 'jsrepo';
import { repository } from "jsrepo/outputs";

export default defineConfig({
  registry: {
    name: "NtaKit",
    items: [
      {
        name: "animated-beam",
        type: "registry:component",
        files: [{ path: "src/components/registry/AnimatedBeam.jsx" }]
      },
      {
        name: "background",
        type: "registry:component",
        files: [{ path: "src/components/registry/KineticGrid.jsx" }]
      },
      {
        name: "grid-trail",
        type: "registry:component",
        files: [{ path: "src/components/registry/GridTrailBackground.jsx" }]
      },
      {
        name: "feature-gallery",
        type: "registry:component",
        files: [{ path: "src/components/registry/FeatureGallery.jsx" }]
      },
      {
        name: "github-isometric",
        type: "registry:component",
        files: [{ path: "src/components/registry/GithubIsometric.jsx" }]
      },
      {
        name: "magnetic-effect",
        type: "registry:component",
        files: [{ path: "src/components/registry/Magnet.jsx" }]
      },
      {
        name: "submit-button",
        type: "registry:component",
        files: [{ path: "src/components/registry/SubmitButton.jsx" }]
      },
      {
        name: "contact-form",
        type: "registry:component",
        files: [{ path: "src/components/registry/ContactForm.jsx" }]
      }
    ],
    // This is the most important part so that .json file per component is created!
    outputs: [repository()],
  },
  paths: {
    components: './src/components/registry',
		component: './src/playground'
  }
});