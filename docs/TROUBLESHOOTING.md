# Troubleshooting

## Nothing exports
In the Code Editor, exports do not start automatically. After you click **Run**, go to **Tasks** (top-right) and click **Run** on each pending task.

## "User memory limit exceeded" or "Computation timed out"
Try one or more:
- Reduce the export region
- Increase `scale`
- Export tiled regions (split into tiles)
- Avoid `.reproject()` unless you really need it

## maxPixels error
Increase `maxPixels` in the export call (e.g., `1e13`). Be mindful: huge exports take time and can fail.
