// Registers the video chosen by the VIDEO env var (render.command asks). Story = src/videos/<VIDEO>/.
import {Composition} from 'remotion';
import {Video, TOTAL} from './engine/render/Video';
import {Sample, SAMPLE_FRAMES} from './sample/Sample';
export const Root = () => (<>
  <Composition id="Video" component={Video} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
  <Composition id="Preview" component={Video} durationInFrames={TOTAL} fps={30} width={540} height={960} />
  <Composition id="Sample" component={Sample} durationInFrames={SAMPLE_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="SamplePreview" component={Sample} durationInFrames={SAMPLE_FRAMES} fps={30} width={540} height={960} />
</>);
